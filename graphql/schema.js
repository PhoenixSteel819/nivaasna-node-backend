import { gql } from "apollo-server-express";

export const typeDefs = gql`
  type User {
    id: ID!
    name: String
    email: String
  }

  type Property {
    id: ID!
    title: String!
    description: String
    city: String
    locality: String
    price: Float
    propertyType: String
    images: [String]
    bedrooms: Int
    bathrooms: Int
    areaSqFt: Float
    listedBy: User
    createdAt: String
  }

  input PropertyInput {
    title: String!
    description: String
    city: String
    locality: String
    price: Float
    propertyType: String
    images: [String]
    bedrooms: Int
    bathrooms: Int
    areaSqFt: Float
  }

  type Query {
    properties(city: String, minPrice: Float, maxPrice: Float, propertyType: String, q: String, page: Int, limit: Int, sort: String): [Property]
    property(id: ID!): Property
  }

  type Mutation {
    addProperty(input: PropertyInput!): Property
  }
`;
