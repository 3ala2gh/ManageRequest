import { CreateClientSchema } from './CreateClient.schema';
import z from 'zod';


const preprocessEmpty = (val: unknown) => { 
    return val;
};


export const UpdateClientSchema = CreateClientSchema.omit({ password: true }).extend({
  name: z.preprocess(preprocessEmpty, CreateClientSchema.shape.name),
  email: z.preprocess(preprocessEmpty, CreateClientSchema.shape.email),
  projectName: z.preprocess(preprocessEmpty, CreateClientSchema.shape.projectName),
  phoneNumber: z.preprocess(preprocessEmpty, CreateClientSchema.shape.phoneNumber),
  
  pages: z.preprocess(
    preprocessEmpty,
    z.array(z.string()) 
  ),

  teamId: z.preprocess(
    (val: unknown) => ( Number(val)),
    z.number() 
  ),
  
  
  morePages: z.preprocess(preprocessEmpty, CreateClientSchema.shape.morePages),
});

export type UpdateClientFormData = z.infer<typeof UpdateClientSchema>;